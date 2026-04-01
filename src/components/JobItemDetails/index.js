// src/components/JobItemDetails/index.js
import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsStarFill, BsBriefcaseFill} from 'react-icons/bs'
import {MdLocationOn} from 'react-icons/md'
import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  inProgress: 'IN_PROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

class JobItemDetails extends Component {
  state = {
    jobDetails: null,
    similarJobs: [],
    skills: [],
    lifeAtCompany: null,
    apiStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const {match} = this.props
    const {params} = match
    const {id} = params

    const apiUrl = `https://apis.ccbp.in/jobs/${id}`
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }
    const response = await fetch(apiUrl, options)
    if (response.ok === true) {
      const data = await response.json()
      const jobDetails = {
        id: data.job_details.id,
        title: data.job_details.title,
        rating: data.job_details.rating,
        companyLogoUrl: data.job_details.company_logo_url,
        employmentType: data.job_details.employment_type,
        jobDescription: data.job_details.job_description,
        location: data.job_details.location,
        packagePerAnnum: data.job_details.package_per_annum,
        companyWebsiteUrl: data.job_details.company_website_url,
      }

      const skills = data.job_details.skills.map(each => ({
        name: each.name,
        imageUrl: each.image_url,
      }))

      const lifeAtCompany = {
        description: data.job_details.life_at_company.description,
        imageUrl: data.job_details.life_at_company.image_url,
      }

      const similarJobs = data.similar_jobs.map(each => ({
        id: each.id,
        title: each.title,
        rating: each.rating,
        companyLogoUrl: each.company_logo_url,
        employmentType: each.employment_type,
        jobDescription: each.job_description,
        location: each.location,
      }))

      this.setState({
        jobDetails,
        skills,
        lifeAtCompany,
        similarJobs,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderLoadingView = () => (
    <div className='loader-container' data-testid='loader'>
      <Loader type='ThreeDots' color='#ffffff' height='50' width='50' />
    </div>
  )

  onClickRetry = () => {
    this.getJobDetails()
  }

  renderFailureView = () => (
    <div className='job-details-failure-view'>
      <img
        src='https://assets.ccbp.in/frontend/react-js/failure-img.png'
        alt='failure view'
        className='job-details-failure-img'
      />
      <h1 className='job-details-failure-heading'>
        Oops! Something Went Wrong
      </h1>
      <p className='job-details-failure-description'>
        We cannot seem to find the page you are looking for
      </p>
      <button
        type='button'
        className='retry-button'
        onClick={this.onClickRetry}
      >
        Retry
      </button>
    </div>
  )

  renderSkills = () => {
    const {skills} = this.state
    return (
      <>
        <h1 className='section-heading'>Skills</h1>
        <ul className='skills-list'>
          {skills.map(each => (
            <li key={each.name} className='skill-item'>
              <img
                src={each.imageUrl}
                alt={each.name}
                className='skill-image'
              />
              <p className='skill-name'>{each.name}</p>
            </li>
          ))}
        </ul>
      </>
    )
  }

  renderSimilarJobs = () => {
    const {similarJobs} = this.state
    return (
      <div className='similar-jobs-section'>
        <h1 className='section-heading'>Similar Jobs</h1>
        <ul className='similar-jobs-list'>
          {similarJobs.map(each => (
            <li key={each.id} className='similar-job-card'>
              <div className='job-header'>
                <img
                  src={each.companyLogoUrl}
                  alt='similar job company logo'
                  className='company-logo'
                />
                <div>
                  <h1 className='job-title'>{each.title}</h1>
                  <div className='job-rating'>
                    <BsStarFill className='star-icon' />
                    <p className='rating-text'>{each.rating}</p>
                  </div>
                </div>
              </div>
              <h1 className='description-heading'>Description</h1>
              <p className='job-description'>{each.jobDescription}</p>
              <div className='job-meta'>
                <div className='location-employment'>
                  <div className='location'>
                    <MdLocationOn className='meta-icon' />
                    <p className='meta-text'>{each.location}</p>
                  </div>
                  <div className='employment'>
                    <BsBriefcaseFill className='meta-icon' />
                    <p className='meta-text'>{each.employmentType}</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  renderJobDetailsView = () => {
    const {jobDetails, skills, lifeAtCompany} = this.state
    if (jobDetails === null) {
      return null
    }

    const {
      title,
      rating,
      companyLogoUrl,
      employmentType,
      jobDescription,
      location,
      packagePerAnnum,
      companyWebsiteUrl,
    } = jobDetails

    return (
      <div className='job-details-card'>
        <div className='job-header'>
          <img
            src={companyLogoUrl}
            alt='job details company logo'
            className='company-logo'
          />
          <div>
            <h1 className='job-title'>{title}</h1>
            <div className='job-rating'>
              <BsStarFill className='star-icon' />
              <p className='rating-text'>{rating}</p>
            </div>
          </div>
        </div>
        <div className='job-meta'>
          <div className='location-employment'>
            <div className='location'>
              <MdLocationOn className='meta-icon' />
              <p className='meta-text'>{location}</p>
            </div>
            <div className='employment'>
              <BsBriefcaseFill className='meta-icon' />
              <p className='meta-text'>{employmentType}</p>
            </div>
          </div>
          <p className='package'>{packagePerAnnum}</p>
        </div>
        <hr className='job-separator' />
        <div className='job-description-header'>
          <h1 className='description-heading'>Description</h1>
          <a
            href={companyWebsiteUrl}
            target='_blank'
            rel='noreferrer'
            className='visit-link'
          >
            Visit
          </a>
        </div>
        <p className='job-description'>{jobDescription}</p>
        {skills.length > 0 && this.renderSkills()}
        {lifeAtCompany && (
          <div className='life-at-company-section'>
            <h1 className='section-heading'>Life at Company</h1>
            <div className='life-at-company-content'>
              <p className='life-description'>{lifeAtCompany.description}</p>
              <img
                src={lifeAtCompany.imageUrl}
                alt='life at company'
                className='life-image'
              />
            </div>
          </div>
        )}
        {this.renderSimilarJobs()}
      </div>
    )
  }

  renderJobDetails = () => {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      case apiStatusConstants.success:
        return this.renderJobDetailsView()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      default:
        return null
    }
  }

  render() {
    return (
      <div className='job-details-bg-container'>
        <Header />
        <div className='job-details-content'>{this.renderJobDetails()}</div>
      </div>
    )
  }
}

export default JobItemDetails
